'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { ArrowUp, ArrowDown, Loader2 } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { VOTE_COST, ROUND_DURATION, PAYOUT_PERCENTAGE, GuagrImage } from '@/lib/data';
import { formatCurrency } from '@/lib/utils';
import { shouldVisualizeVoteSplit } from '@/ai/flows/visualize-vote-split';
import VoteResultChart from '@/components/vote-result-chart';
import { Progress } from '@/components/ui/progress';

type VoteType = 'up' | 'down';
type Votes = { up: number; down: number };
type VotedUsers = { [key: string]: VoteType };

export default function Home() {
  const { images, balance, setBalance, addTransaction } = useWallet();
  const { toast } = useToast();
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [votes, setVotes] = useState<Votes>({ up: 0, down: 0 });
  const [userVote, setUserVote] = useState<VoteType | null>(null);
  const [votedUsers, setVotedUsers] = useState<VotedUsers>({});
  const [showResults, setShowResults] = useState(false);
  const [visualization, setVisualization] = useState<{ type: string, shouldShow: boolean } | null>(null);
  const [isRoundEnding, setIsRoundEnding] = useState(false);
  const [key, setKey] = useState(Date.now()); // Used to force re-render on new round
  
  const activeImage = useMemo(() => images[activeImageIndex], [images, activeImageIndex]);

  const handleRoundEnd = useCallback(() => {
    setIsRoundEnding(true);
    const totalVotes = votes.up + votes.down;
    if (totalVotes > 0) {
      const winner = votes.up > votes.down ? 'up' : votes.down > votes.up ? 'down' : 'tie';
      const totalPool = totalVotes * VOTE_COST;
      const payoutPool = totalPool * PAYOUT_PERCENTAGE;

      if (winner !== 'tie') {
        const winners = Object.keys(votedUsers).filter(userId => votedUsers[userId] === winner);
        if (winners.length > 0) {
          const individualPayout = payoutPool / winners.length;
          
          if (userVote === winner) {
            setBalance(balance + individualPayout);
            addTransaction({ type: 'payout', amount: individualPayout, description: `Won round for "${activeImage.title}"` });
            toast({ title: "You won!", description: `You received ${formatCurrency(individualPayout)}.` });
          } else {
             toast({ title: "Round Over", description: `The winning vote was '${winner}'.` });
          }
        }
      } else {
        // Refund logic for ties
        if(userVote){
          setBalance(balance + VOTE_COST);
          addTransaction({ type: 'payout', amount: VOTE_COST, description: `Vote refunded (tie) for "${activeImage.title}"` });
          toast({ title: "It's a tie!", description: `Your vote cost of ${formatCurrency(VOTE_COST)} has been refunded.` });
        }
      }
    }

    setTimeout(() => {
      setActiveImageIndex(prev => (prev + 1) % images.length);
      setTimeLeft(ROUND_DURATION);
      setVotes({ up: 0, down: 0 });
      setUserVote(null);
      setVotedUsers({});
      setShowResults(false);
      setVisualization(null);
      setIsRoundEnding(false);
      setKey(Date.now());
    }, 3000);
  }, [votes, balance, userVote, votedUsers, images.length, activeImageIndex, setBalance, addTransaction, toast, activeImage.title]);

  useEffect(() => {
    if (timeLeft <= 0 && !isRoundEnding) {
      handleRoundEnd();
    }
    
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, handleRoundEnd, isRoundEnding]);

  const handleVote = async (vote: VoteType) => {
    if (userVote || balance < VOTE_COST) {
      toast({ title: "Can't vote", description: userVote ? "You have already voted." : "Insufficient funds.", variant: 'destructive'});
      return;
    }

    setBalance(balance - VOTE_COST);
    addTransaction({ type: 'vote', amount: -VOTE_COST, description: `Voted on "${activeImage.title}"` });
    setUserVote(vote);
    setVotedUsers({ ...votedUsers, 'currentUser': vote }); // Simulate current user
    const newVotes = { ...votes, [vote]: votes[vote] + 1 };
    setVotes(newVotes);
    setShowResults(true);

    try {
      const result = await shouldVisualizeVoteSplit({ upVotes: newVotes.up, downVotes: newVotes.down });
      setVisualization({ type: result.visualizationSuggestion, shouldShow: result.shouldVisualize });
    } catch(e) {
      console.error("AI flow failed", e);
      setVisualization({ type: 'text', shouldShow: true }); // Fallback to show text split
    }
  };
  
  const totalVotes = votes.up + votes.down;
  const upPercentage = totalVotes > 0 ? (votes.up / totalVotes) * 100 : 0;
  const downPercentage = totalVotes > 0 ? (votes.down / totalVotes) * 100 : 0;
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (!activeImage) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card key={key} className="w-full max-w-3xl animate-in fade-in zoom-in-95 duration-500 overflow-hidden shadow-2xl bg-card/80 backdrop-blur-sm">
        <div className="relative aspect-[3/2] w-full">
           <Image src={activeImage.url} alt={activeImage.title} layout="fill" objectFit="cover" className="transition-transform duration-500 ease-in-out group-hover:scale-105" data-ai-hint="dramatic landscape" />
           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
           <div className="absolute bottom-0 left-0 p-6">
              <h2 className="text-3xl font-headline font-bold text-white shadow-md">{activeImage.title}</h2>
           </div>
           <div className="absolute top-4 right-4 bg-background/80 text-foreground font-mono text-lg font-semibold px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm">
             {formatTime(timeLeft)}
           </div>
        </div>

        <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex gap-4">
                <Button variant="outline" size="lg" className="w-full h-24 flex-col gap-2 group border-success/50 hover:bg-success/10 hover:border-success" onClick={() => handleVote('up')} disabled={!!userVote || isRoundEnding}>
                  <ArrowUp className="h-8 w-8 text-success transition-transform group-hover:-translate-y-1" />
                  <span className="text-xl font-bold text-success">UP</span>
                  {userVote === 'up' && <div className="absolute inset-0 bg-success/20 rounded-md" />}
                </Button>
                <Button variant="outline" size="lg" className="w-full h-24 flex-col gap-2 group border-destructive/50 hover:bg-destructive/10 hover:border-destructive" onClick={() => handleVote('down')} disabled={!!userVote || isRoundEnding}>
                  <ArrowDown className="h-8 w-8 text-destructive transition-transform group-hover:translate-y-1" />
                  <span className="text-xl font-bold text-destructive">DOWN</span>
                   {userVote === 'down' && <div className="absolute inset-0 bg-destructive/20 rounded-md" />}
                </Button>
              </div>

              <div className="relative h-24 flex items-center justify-center">
                {isRoundEnding && <p className="text-lg font-semibold animate-pulse">Calculating results...</p>}
                {!isRoundEnding && showResults && (
                   <div className="w-full animate-in fade-in duration-500">
                     {visualization?.shouldShow ? (
                        <VoteResultChart data={[
                          { name: 'up', value: votes.up, fill: 'hsl(var(--chart-1))' },
                          { name: 'down', value: votes.down, fill: 'hsl(var(--chart-2))' }
                        ]} />
                     ) : (
                       <div className='w-full space-y-2'>
                        <div>
                          <div className='flex justify-between text-sm font-medium text-success mb-1'><span>UP</span><span>{upPercentage.toFixed(0)}%</span></div>
                           <Progress value={upPercentage} className="h-2 [&>div]:bg-success" />
                        </div>
                        <div>
                          <div className='flex justify-between text-sm font-medium text-destructive mb-1'><span>DOWN</span><span>{downPercentage.toFixed(0)}%</span></div>
                          <Progress value={downPercentage} className="h-2 [&>div]:bg-destructive"/>
                        </div>
                       </div>
                     )}
                   </div>
                )}
                 {!isRoundEnding && !showResults && <p className="text-muted-foreground">Cast your vote to see the results.</p>}
              </div>
            </div>
            <div className="text-center text-sm text-muted-foreground mt-4">
              Vote cost: {formatCurrency(VOTE_COST)}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
